
// ================= SCENE 09 - THE DECISION (61.35 - 68.00) =================
// The bubble bursts into white particles ("Jangan-jangan..."), Satria turns serious/hopeful, runs to his ride (Honda Vario, see docs), hops on, rides with speed lines + dust,
// time-skip through the kampung (hard cut with a short blur), brakes hard in front of Budi's house with a dust puff at the rear wheel.
scn({ id: 's09', t0: 61.35, t1: 68.0, indoor: false,
  sfx: [[61.4, 0.7, 'bubble burst shimmer sparkle'], [62.1, 1.0, 'fast footsteps running on concrete'], [63.2, 3.9, 'scooter engine revving comedic, riding by, wind whoosh'], [65.4, 0.4, 'whoosh time skip'], [66.9, 0.9, 'scooter hard brake tire squeak'], [67.4, 0.6, 'feet landing, small dust']],
  setup() { measureVario(); },
  segs: [
    { t0: 61.35, t1: 63.25, dof: 0.003, keys: [
      { t: 61.35, pos: [SH.door.x + 0.3, 1.2, SH.door.z - 1.0], tgt: [SH.door.x, 1.0, SH.door.z - 0.2], fov: 36, ease: 'flow' },
      { t: 62.3, pos: [SH.door.x + 0.95, 1.55, SH.door.z - 1.25], tgt: [SH.door.x - 0.1, 0.7, SH.door.z - 2.4], fov: 46, ease: 'flow' },
      { t: 63.25, pos: [-5.8, 0.9, -19.4], tgt: [-7.2, 0.7, -16.4], fov: 44, ease: 'hold' }] },
    { t0: 63.25, t1: 65.4, keys: () => { const ks = []; for (let k = 0; k <= 8; k++) { const t = 63.25 + 2.15 * k / 8, P = rideP(t), tn = rideTan(t), side = V3().crossVectors(upV, tn).normalize();
      ks.push({ t, pos: [P.x - side.x * 2.5 - tn.x * 0.6, 1.25, P.z - side.z * 2.5 - tn.z * 0.6], tgt: [P.x + tn.x * 0.8, 0.6, P.z + tn.z * 0.8], fov: 46, ease: k === 8 ? 'hold' : 'flow' }); } return ks; } },
    { t0: 65.4, t1: 66.65, keys: [
      { t: 65.4, pos: [-4.6, 1.0, -30.6], tgt: [-1.5, 0.7, -25.0], fov: 48, ease: 'flow' },
      { t: 66.65, pos: [-4.7, 1.0, -30.8], tgt: [-2.2, 0.6, -28.8], fov: 44, ease: 'hold' }] },
    { t0: 66.65, t1: 68.0, keys: [
      { t: 66.65, pos: [-0.4, 1.45, -30.4], tgt: [-3.0, 0.9, -27.6], fov: 46, ease: 'flow' },
      { t: 68.0, pos: [-0.6, 1.45, -30.6], tgt: [-3.6, 1.0, -27.0], fov: 46, ease: 'hold' }] }],
  perform(t) {
    HERO.satria.setDoor(1);
    // bubble bursts into white particles at 61.4
    overlay(() => { const u = t - 61.4; if (u < 0 || u > 0.9) return; og.save(); for (let i = 0; i < 46; i++) { const a = hsh(i * 2.1) * 6.28, sp = (0.1 + 0.5 * hsh(i * 3.3)) * W, r = (5 + 14 * hsh(i * 1.7)) * W / 720, x = 0.66 * W + Math.cos(a) * sp * (1 - Math.exp(-u * 4)), y = 0.33 * H + Math.sin(a) * sp * (1 - Math.exp(-u * 4)) + 60 * u * u;
      og.globalAlpha = (1 - u / 0.9); og.fillStyle = '#fff'; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); } og.restore(); });
    const door = SH.door.clone().add(V3(0, 0, -0.2)), gate = V3(-7.84, 0, -15.55), mount = V3(-7.45, 0, -16.0);
    HERO.satria.setGate(ss(61.9, 62.3, t)); HERO.satria.group.updateMatrixWorld(true);
    if (t < 62.0) { parkHome(); place(sat, door, Math.PI); play(sat, 'standing_relax', t); sat.root.updateMatrixWorld(true); look(sat, V3(0, 0, -1), 1);
      sat.setFace({ expr: 'determined', open: 0, look: [0, 0], blink: blinkAt(t, 10) }); }
    else if (t < 62.55) { parkHome(); const w = walkTo(sat, door, gate, 62.0, 62.55, t, { yaw0: Math.PI, rate: 2.0 }); if (w.moving) play(sat, 'run', (t - 62.0) * 1.1); sat.setFace({ expr: 'determined', open: 0, look: [0, 0] }); }
    else if (t < 63.0) { parkHome(); const w = walkTo(sat, gate, mount, 62.55, 63.0, t, { rate: 1.6, yaw1: Math.PI / 2 }); if (w.moving) play(sat, 'run', (t - 62.55) * 1.1); sat.setFace({ expr: 'determined', open: 0, look: [0, 0] }); }
    else if (t < RIDE0) { bikeAt(VP0, V3(1, 0, 0)); riderOn(sat, 0); }
    else if (t < RIDE1) { const P = rideP(t), tn = rideTan(t), brake = pulse(RIDE1 - 0.35, RIDE1 + 0.05, t); bikeAt(P, tn, 0, 0.08 * brake); riderOn(sat, 0.3 * brake); }
    else if (t < 66.9) { const P = PATH.getPointAt(1), tn = PATH.getTangentAt(0.999); bikeAt(P, tn, 0, 0); riderOn(sat, 0); }
    else { const P = PATH.getPointAt(1), tn = PATH.getTangentAt(0.999); bikeAt(P, tn); const a = P.clone().add(V3(0.0, 0, 0.55));
      const w = walkTo(sat, a, DLG.sat, 66.9, 67.95, t, { yaw0: yawFrom(P, P.clone().add(tn)), yaw1: -Math.PI / 2, rate: 2.0 }); if (w.moving) play(sat, 'run', (t - 66.9) * 1.1); }
    if (t >= 63.0 && t < 66.9) sat.setFace({ expr: t > 66.8 ? 'surprised' : 'excited', open: 0.0, look: [0.2, 0], brows: 'angry', blink: blinkAt(t, 10) });
    blobUnder(sat);
    speedLines(t, pulse(63.3, 65.35, t)); STATE.whip = 0.04 * pulse(65.25, 65.6, t);
    dustPuff(t, RIDE1 - 0.1, PATH.getPointAt(1).clone().sub(PATH.getTangentAt(0.999).multiplyScalar(0.55)), { n: 10, spread: 0.7, size: 0.5 });
    if (t >= 63.25 && t < RIDE1) dustPuff(t, 63.3, PATH.getPointAt(0.0).clone(), { n: 8, spread: 0.6, size: 0.4 });
  } });

globalThis.S9 = S9; globalThis.measureVario = measureVario; globalThis.rideP = rideP;
