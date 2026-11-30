
// ================= SCENE 01 - THE MISSING FISH (0.00 - 2.70) =================
// Satria in the bedroom, over-the-shoulder at the aquarium; a black fish silhouette blinks twice and vanishes, a big "?" pops, he scratches his head.
// Camera: slow dolly-in, OTS.  SFX: aquarium bubbles, mysterious pop, subtle comedic confusion.
scn({ id: 's01', t0: 0, t1: 2.7, indoor: true,
  sfx: [[0.0, 2.7, 'aquarium bubbles ambience, soft water filter hum'], [0.95, 0.4, 'mysterious soft pop'], [1.55, 0.4, 'mysterious soft pop'], [1.9, 0.5, 'comedic confusion wobble sound']],
  segs: [{ t0: 0, t1: 2.7, shake: null, keys: [
    { t: 0.0, pos: [OFF.B.x + 2.75, 1.68, 1.9], tgt: [OFF.B.x + 1.5, 1.3, -1.8], fov: 50, ease: 'flow' },
    { t: 2.7, pos: [OFF.B.x + 2.3, 1.52, 0.75], tgt: [OFF.B.x + 1.5, 1.22, -1.8], fov: 48, ease: 'hold' }] }],
  perform(t) {
    const tank = BD.anchors.tankFront, P = wp(BD, V3(tank.x - 0.28, 0, -0.78));
    place(sat, P, Math.PI);                                                       // faces -z, the aquarium
    play(sat, 'standing_relax', t * 0.8);
    const scratch = ss(1.95, 2.25, t); if (scratch > 0) play(sat, 'scratch', (t - 1.95) * 1.0 + 0.1, { weight: scratch });
    sat.root.updateMatrixWorld(true);
    lean(sat, 0.28 * ss(0.1, 0.8, t) * (1 - 0.6 * scratch), 0);
    const aq = BD.group.localToWorld(V3(BD.anchors.tank.x, 1.2, BD.anchors.tank.z));
    look(sat, aq.clone().sub(wpos(sat, 'Head')).setY(0.0).normalize().multiplyScalar(0.8).add(V3(0, -0.25 * (1 - scratch), 0)).add(V3(0, 0, 0)), 1);
    say(sat, t, 'SATRIA', { expr: t < 1.9 ? 'confused' : 'bored', look: [0.2, -0.1], seed: 1 });
    blobUnder(sat);
    // the fish silhouette: blinks twice (0.95-1.2, 1.5-1.75) then is gone
    BD.fish.visible = (t > 0.55 && t < 1.2) || (t > 1.5 && t < 1.78); BD.fish.material.opacity = 0.9 * (BD.fish.visible ? 1 : 0);
    BD.fish.position.x = Math.sin(t * 2.2) * 0.25; BD.fish.position.y = BD.tankInfo.ty + 0.38 + Math.sin(t * 3.1) * 0.05;
    // big "?" pops above the tank at 0.7 s
    overlay(() => { const [x, y] = toScreen(BD.group.localToWorld(V3(BD.anchors.tank.x, 2.0, BD.anchors.tank.z + 0.1))); popSign('?', x, Math.max(y, 0.2 * H), 150 * W / 720, t, 0.7, { life: 2.0 }); });
  },
});
