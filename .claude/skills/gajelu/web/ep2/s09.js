
// ================= SCENE 09 - THE DECISION (61.35 - 68.00) =================
// The bubble bursts into white particles ("Jangan-jangan..."), Satria turns serious/hopeful, runs to his ride (Honda Vario, see docs), hops on, rides with speed lines + dust,
// time-skip through the kampung (hard cut with a short blur), brakes hard in front of Budi's house with a dust puff at the rear wheel.
const S9 = { sx: V3(), seatL: V3(), gripL: V3(), gripR: V3(), boardY: 0.12, L: 1, H: 1, measured: false };
const VP0 = V3(-7.4, 0, -16.4);
const PATH = new THREE.CatmullRomCurve3([V3(-7.4, 0, -16.4), V3(-5.0, 0, -16.6), V3(-2.6, 0, -16.7), V3(-1.5, 0, -19.0), V3(-1.5, 0, -24.5), V3(-1.9, 0, -28.2), V3(-4.6, 0, -28.7)], false, 'centripetal');
const PL = PATH.getLength(), RIDE0 = 63.25, RIDE1 = 67.1;
const prof = (x, a = 0.1, b = 0.1) => { x = cl(x); const N = 1 - (a + b) / 2; if (x < a) return x * x / (2 * a) / N; if (x <= 1 - b) return (x - a / 2) / N; const y = 1 - x; return 1 - y * y / (2 * b) / N; };
const rideP = (t) => PATH.getPointAt(prof((t - RIDE0) / (RIDE1 - RIDE0))), rideTan = (t) => PATH.getTangentAt(Math.min(0.999, Math.max(0.001, prof((t - RIDE0) / (RIDE1 - RIDE0)))));
function measureVario() { if (S9.measured) return; S9.measured = true; const inn = VARIO.inner; VARIO.root.position.set(0, 0, 0); VARIO.root.rotation.set(0, 0, 0); inn.rotation.set(0, 0, 0); inn.position.set(0, 0, 0); VARIO.root.updateMatrixWorld(true);
  const collect = () => { VARIO.root.updateMatrixWorld(true); const pts = []; VARIO.root.traverse((o) => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) pts.push(V3(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(o.matrixWorld)); } }); return pts; };
  let pts = collect(), bb = new THREE.Box3().setFromPoints(pts);
  const top = pts.filter((p) => p.y > bb.max.y - 0.12 * (bb.max.y - bb.min.y)), cx = (bb.min.x + bb.max.x) / 2, mx = top.reduce((a, p) => a + p.x, 0) / top.length;   // mirrors / handlebar are the highest points: they are the FRONT
  S9.flip = mx < cx; if (S9.flip) inn.rotation.y = Math.PI; pts = collect(); bb = new THREE.Box3().setFromPoints(pts); inn.position.y = -bb.min.y; inn.position.x = -(bb.min.x + bb.max.x) / 2; pts = collect(); bb = new THREE.Box3().setFromPoints(pts);
  S9.bb = bb; S9.L = bb.max.x - bb.min.x; S9.H = bb.max.y; const front = pts.filter((p) => p.x > bb.max.x - 0.28 * S9.L && p.y > 0.62 * S9.H && p.y < 0.95 * S9.H);
  let zl = 0.2, zr = -0.2, gx = bb.max.x - 0.12 * S9.L; for (const p of front) { zl = Math.max(zl, Math.min(0.34, p.z)); zr = Math.min(zr, Math.max(-0.34, p.z)); }
  S9.gripL = V3(gx, 0.8 * S9.H, zl * 0.85); S9.gripR = V3(gx, 0.8 * S9.H, zr * 0.85);
  const rc = new THREE.Raycaster(); const seatX = bb.min.x + 0.34 * S9.L; rc.set(V3(seatX, 3, 0), V3(0, -1, 0)); const h = rc.intersectObject(VARIO.root, true)[0]; S9.seatL = V3(seatX, h ? h.point.y : 0.62 * S9.H, 0);
  S9.boardY = 0.22 * S9.H; S9.boardX = bb.min.x + 0.66 * S9.L; }
function bikeAt(P, tan, roll = 0, pitch = 0) { measureVario(); VARIO.root.visible = true; VARIO.root.position.copy(P); VARIO.root.rotation.set(0, Math.atan2(-tan.z, tan.x), 0); VARIO.root.rotateX(roll); VARIO.root.rotateZ(pitch); VARIO.root.updateMatrixWorld(true); }
function riderOn(C, ta = 0) {                                                       // seated on the Vario, both hands on the grips, feet on the board
  const w = (v) => VARIO.root.localToWorld(v.clone()), seat = w(S9.seatL); const fwd = VARIO.root.localToWorld(V3(1, 0, 0)).sub(VARIO.root.position).normalize(); const yaw = Math.atan2(fwd.x, fwd.z);
  place(C, V3(seat.x, seat.y - C.hipY + 0.02, seat.z), yaw); C.root.updateMatrixWorld(true);
  const side = V3().crossVectors(upV, fwd).normalize();
  lean(C, 0.12 + ta, 0);
  for (const [P, g] of [['L_', S9.gripL], ['R_', S9.gripR]]) armPalm(C, P, w(g), -0.2, S_(P) * 0.5, -0.4);
  for (const [P, z] of [['L_', 0.2], ['R_', -0.2]]) { const f = w(V3(S9.boardX, S9.boardY + 0.02, z)); const th = wpos(C, P + 'Thigh'); ik(B(C, P + 'Thigh'), B(C, P + 'Calf'), B(C, P + 'Foot'), f.add(V3(0, C.footY, 0)), th.clone().addScaledVector(fwd, 0.6).add(V3(0, 0.1, 0))); }
  C.root.updateMatrixWorld(true); }
function speedLines(t, k) { if (k <= 0.01) return; overlay(() => { og.save(); og.strokeStyle = 'rgba(255,255,255,.55)'; og.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const r = hsh(i * 3.7 + Math.floor(t * 12)), y = (hsh(i * 1.3 + 9) * H), x0 = (r < 0.5 ? 0 : 0.7) * W + hsh(i + Math.floor(t * 12) * 0.31) * 0.3 * W, len = (0.12 + 0.2 * hsh(i * 5.1)) * W * k; og.lineWidth = (2 + 3 * hsh(i * 2.2)) * W / 720; og.globalAlpha = 0.7 * k; og.beginPath(); og.moveTo(x0, y); og.lineTo(x0 + len, y); og.stroke(); } og.restore(); }); }
scn({ id: 's09', t0: 61.35, t1: 68.0, indoor: false,
  sfx: [[61.4, 0.7, 'bubble burst shimmer sparkle'], [62.1, 1.0, 'fast footsteps running on concrete'], [63.2, 3.9, 'scooter engine revving comedic, riding by, wind whoosh'], [65.4, 0.4, 'whoosh time skip'], [66.9, 0.9, 'scooter hard brake tire squeak'], [67.4, 0.6, 'feet landing, small dust']],
  setup() { measureVario(); },
  segs: [
    { t0: 61.35, t1: 63.25, dof: 0.003, keys: [
      { t: 61.35, pos: [SH.door.x + 0.3, 1.2, SH.door.z - 1.0], tgt: [SH.door.x, 1.0, SH.door.z - 0.2], fov: 36, ease: 'flow' },
      { t: 62.3, pos: [SH.door.x + 1.2, 1.6, SH.door.z - 2.0], tgt: [SH.door.x - 0.2, 0.7, SH.door.z - 2.2], fov: 44, ease: 'flow' },
      { t: 63.25, pos: [-5.8, 0.9, -19.4], tgt: [-7.2, 0.7, -16.4], fov: 44, ease: 'hold' }] },
    { t0: 63.25, t1: 65.4, keys: () => { const ks = []; for (let k = 0; k <= 8; k++) { const t = 63.25 + 2.15 * k / 8, P = rideP(t), tn = rideTan(t), side = V3().crossVectors(upV, tn).normalize();
      ks.push({ t, pos: [P.x + side.x * 3.3 - tn.x * 0.8, 1.1, P.z + side.z * 3.3 - tn.z * 0.8], tgt: [P.x + tn.x * 0.8, 0.6, P.z + tn.z * 0.8], fov: 46, ease: k === 8 ? 'hold' : 'flow' }); } return ks; } },
    { t0: 65.4, t1: 67.1, keys: [
      { t: 65.4, pos: [-5.4, 0.9, -26.4], tgt: [-1.4, 0.7, -27.6], fov: 48, ease: 'flow' },
      { t: 67.1, pos: [-5.5, 0.9, -26.6], tgt: [-4.2, 0.6, -28.7], fov: 44, ease: 'hold' }] },
    { t0: 67.1, t1: 68.0, keys: [
      { t: 67.1, pos: [-3.0, 1.5, -31.2], tgt: [-7.6, 1.2, -28.3], fov: 46, ease: 'flow' },
      { t: 68.0, pos: [-3.2, 1.5, -31.6], tgt: [-7.9, 1.2, -28.3], fov: 46, ease: 'hold' }] }],
  perform(t) {
    HERO.satria.setDoor(1);
    // bubble bursts into white particles at 61.4
    overlay(() => { const u = t - 61.4; if (u < 0 || u > 0.9) return; og.save(); for (let i = 0; i < 46; i++) { const a = hsh(i * 2.1) * 6.28, sp = (0.1 + 0.5 * hsh(i * 3.3)) * W, r = (5 + 14 * hsh(i * 1.7)) * W / 720, x = 0.66 * W + Math.cos(a) * sp * (1 - Math.exp(-u * 4)), y = 0.33 * H + Math.sin(a) * sp * (1 - Math.exp(-u * 4)) + 60 * u * u;
      og.globalAlpha = (1 - u / 0.9); og.fillStyle = '#fff'; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); } og.restore(); });
    const run = t < RIDE0 - 0.25;
    if (t < 62.0) { place(sat, SH.door.clone().add(V3(0, 0, -0.2)), Math.PI); play(sat, 'standing_relax', t); sat.root.updateMatrixWorld(true); look(sat, V3(0, 0, -1), 1);
      sat.setFace({ expr: 'determined', open: 0, look: [0, 0], blink: blinkAt(t, 10) }); }
    else if (t < 63.0) { const a = SH.door.clone().add(V3(0, 0, -0.2)), b = V3(-7.3, 0, -16.1); const w = walkTo(sat, a, b, 62.0, 62.9, t, { rate: 2.0 }); if (w.moving) play(sat, 'run', (t - 62.0) * 1.1); sat.setFace({ expr: 'determined', open: 0, look: [0, 0] }); bikeAt(VP0, V3(1, 0, 0)); }
    else if (t < RIDE1) { const P = rideP(t), tn = rideTan(t), brake = pulse(RIDE1 - 0.35, RIDE1 + 0.05, t), roll = 0.0; bikeAt(P, tn, 0, 0.08 * brake); riderOn(sat, 0.3 * brake); }
    else if (t < 67.5) { const P = PATH.getPointAt(1), tn = PATH.getTangentAt(0.999); bikeAt(P, tn, 0, 0); riderOn(sat, 0); }
    else { const P = PATH.getPointAt(1), tn = PATH.getTangentAt(0.999), side = V3().crossVectors(upV, tn).normalize(); bikeAt(P, tn); const a = P.clone().addScaledVector(side, 0.2), b = P.clone().addScaledVector(side, 1.0).addScaledVector(tn, 0.3);
      walkTo(sat, a, b, 67.5, 67.95, t, { yaw0: yawFrom(P, P.clone().add(tn)), yaw1: -Math.PI / 2 }); }
    if (t >= 62.9 && t < 67.5) sat.setFace({ expr: t > 66.8 ? 'surprised' : 'excited', open: 0.0, look: [0.2, 0], brows: 'angry', blink: blinkAt(t, 10) });
    blobUnder(sat);
    speedLines(t, pulse(63.3, 65.35, t)); STATE.whip = 0.04 * pulse(65.25, 65.6, t);
    dustPuff(t, 67.0, PATH.getPointAt(1).clone().add(V3(0.5, 0, 0.0)), { n: 10, spread: 0.7, size: 0.5 });
    if (t >= 63.25 && t < 66.8) dustPuff(t, 63.3, PATH.getPointAt(0.0).clone(), { n: 8, spread: 0.6, size: 0.4 });
  } });

globalThis.S9 = S9; globalThis.measureVario = measureVario; globalThis.rideP = rideP;
