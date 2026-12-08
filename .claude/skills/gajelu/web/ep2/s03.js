
// ================= SCENE 03 - FRUSTRATED SATRIA (8.30 - 12.20) =================
// Medium close-up, Satria looks at the camera, brows down, lips pursed; scratches head, raises both hands, drops them; then starts moving to search (camera eases out).
const S3 = { P: null };
scn({ id: 's03', t0: 8.3, t1: 12.2, indoor: true,
  sfx: [[8.3, 3.9, 'aquarium bubbles ambience, bedroom'], [10.9, 0.6, 'comedic sigh, subtle pop'], [11.6, 0.8, 'cartoon hands drop thud']],
  setup() { S3.P = wp(BD, V3(0.75, 0, 0.35)); },
  segs: [{ t0: 8.3, t1: 12.2, keys: [
    { t: 8.3, pos: [OFF.B.x + 1.15, 1.42, 2.15], tgt: [OFF.B.x + 0.75, 1.22, 0.3], fov: 36, ease: 'flow' },
    { t: 10.8, pos: [OFF.B.x + 1.0, 1.4, 2.0], tgt: [OFF.B.x + 0.75, 1.2, 0.3], fov: 33, ease: 'flow' },
    { t: 11.4, pos: [OFF.B.x + 1.0, 1.4, 2.0], tgt: [OFF.B.x + 0.75, 1.2, 0.3], fov: 33, ease: 'inout' },
    { t: 12.2, pos: [OFF.B.x + 1.9, 1.7, 3.8], tgt: [OFF.B.x + 1.0, 1.1, 0.2], fov: 44, ease: 'hold' }] }],   // slight zoom-out as he starts moving
  perform(t) {
    const P = S3.P; if (t > 11.7) { walkTo(sat, P, wp(BD, V3(BD.anchors.tankFront.x + 0.1, 0, -0.8)), 11.7, 13.4, t, { yaw0: Math.PI * 0.04, yaw1: Math.PI }); }
    else { place(sat, P, Math.PI * 0.04); play(sat, 'standing_relax', t * 0.9); }       // faces the camera (+z) a hair off-axis
    const up = pulse(11.1, 11.8, t);                                               // both hands up, then dropped
    if (t > 9.6 && t < 10.9) { const k = ss(9.6, 9.9, t) * (1 - ss(10.6, 10.9, t)); scratchHead(sat, 'R_', t, k); }
    if (up > 0.01) for (const Pn of ['L_', 'R_']) armPalm(sat, Pn, wpos(sat, Pn + 'Upperarm').add(V3(S_(Pn) * 0.1, C_UP(sat, up), 0.1)), 0, S_(Pn) * 0.5, -0.2);
    tiltHead(sat, 0.1 * ss(8.4, 9.0, t), -0.04, 0);
    say(sat, t, 'SATRIA', { expr: 'annoyed', look: [0, 0.1], seed: 2 });
    blobUnder(sat);
  } });
