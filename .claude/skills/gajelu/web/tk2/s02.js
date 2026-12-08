// ================= EP2 S02-S04 (6.30 - 19.20 s): jalan ke warung (nyapa Ucup, bukan Satria) -> Bu Wati "Mas Ucup! Mas Ember!" -> "embernya" =================
// Lapangan siang cerah. Satria jalan ke warung Bu Wati, Ucup menjinjing ember di belakangnya, Adit + Bu Wati menyapa Ucup. Narasi = mulut Satria diam.
FACEOFF.set(tuan, 0.12); FACEOFF.set(koh, 0.08);
const W1 = { counter: LW(-8.1, 0.14, -7.2), front: LW(-6.9, 0, -5.7) };
FACEOFF.set(ucup, -0.09);
const P2S = [LW(-12.6, 0, 9.6), LW(-10.0, 0, 2.6), LW(-7.4, 0, -4.9)], P2U = [LW(-13.9, 0, 11.0), LW(-11.6, 0, 4.0), LW(-8.9, 0, -4.7)];
function act02(t) {
  skyOn(0); extras(t, { focus: LW(-8, 0, 0), wave: ss(7.2, 7.7, t) }); EMBU.visible = true;
  const ws = pathWalk(sat, P2S, 6.3, 9.0, t, { yaw1: Math.PI }); upright(sat); face(sat, t, { expr: t < 9.0 ? 'bored' : t < 10.2 ? 'sad' : 'bored' });
  const wu = pathWalk(ucup, P2U, 6.5, 9.3, t, { yaw1: Math.PI + 0.25 }); upright(ucup); face(ucup, t, { expr: t < 8.6 ? 'normal' : 'senang' }); holdBucket(ucup, t, { sway: wu.moving ? 1 : 0.3 });
  // Adit menyapa Ucup (melambai), Bu Wati di balik konter melambai penuh semangat
  st('adit', LW(-10.9, 0, -1.2), 0.9 + Math.PI * 0 + 0.4, t, { expr: 'senang' }); if (t > 8.0) { play(adit, 'wave_goodbye_01', (t - 8.0) * 1.0 % 3, { weight: ss(8.0, 8.4, t) }); upright(adit); }
  st('wati', W1.counter, 0, t, { expr: 'senang' }); if (t > 7.4) { play(wati, 'wave_goodbye_02', (t - 7.4) * 1.0 % 3, { weight: ss(7.4, 7.9, t) }); upright(wati); }
  face(wati, t, { expr: 'happy', mouth: t < 11.2 ? 'smile' : undefined, brows: 'up' }); face(adit, t, { mouth: 'smile' }); return { ws, wu };
}
scn({ id: 'tk2_s02', t0: 6.30, t1: 11.24, indoor: false, light: LIGHT_DAY,
  segs: [
    { kind: 'track', t0: 6.30, t1: 9.05, dof: 0.0022, maxblur: 0.006, keys: () => { const ks = []; for (let t = 6.3; t <= 9.05 + 1e-6; t += 0.35) { const { P, dir } = pathAt(P2S, 6.3, 9.0, t), side = V3(-dir.z, 0, dir.x), u = (t - 6.3) / 2.75, dist = 3.6 - 1.5 * u;
        ks.push(K(t, P.clone().addScaledVector(dir, dist).addScaledVector(side, 0.7 - 0.25 * u).add(V3(0, 1.35 - 0.1 * u, 0)), P.clone().add(V3(0, 1.12, 0)), 40 - 4 * u, 'flow')); } return ks; } },
    CU(sat, 9.05, 11.24, { hf: 0.85, hf1: 0.62, fov: 30, ang: 0.35, push: true, dof: 0.0035, tm: 10.3 }) ],
  perform(t) { act02(t); } });
// ---- S03 Bu Wati (11.24-15.74)
function act03(t) { skyOn(0); extras(t, { focus: LW(-8, 0, -4), wave: 1 }); EMBU.visible = true;
  st('sat', LW(-6.5, 0, -5.4), Math.PI - 0.15, t, { expr: 'sad' }); st('ucup', LW(-8.0, 0, -5.2), Math.PI + 0.35, t, { expr: 'senang' }); holdBucket(ucup, t, { sway: 0.4 });
  st('wati', W1.counter, 0.1, t, { expr: 'happy' }); const sq = t < 13.0 ? 1 : 0.4; play(wati, 'wave_goodbye_01', (t - 11.2) * 1.3 % 3, { weight: 0.9 * sq }); upright(wati);
  face(wati, t, { expr: 'happy', brows: 'up' }); wati.setFace({ ...{}, mouth: 'cheeky', open: talking(t, 'BU WATI') ? Math.min(0.95, talk(t, 1.2)) : 0, brows: 'up', blink: blinkAt(t, 1) }); if (talking(t, 'BU WATI')) speakHead(wati, t, 1.2, 3);
  st('adit', LW(-10.4, 0, -4.0), 0.6, t, { expr: 'senang' }); }
scn({ id: 'tk2_s03', t0: 11.24, t1: 15.74, indoor: false, light: LIGHT_DAY,
  segs: [ CU(wati, 11.24, 13.0, { hf: 0.82, hf1: 0.66, fov: 30, ang: -0.8, push: true, dy: 0.04, dof: 0.003, tm: 12.2 }),
    OTSH(wati, sat, 13.0, 15.74, { back: 1.1, side: 0.55, dy: 0.28, fov: 34, hf1: 0.8, ty: 0.0, tm: 14.3 }) ],
  perform(t) { act03(t); } });
// ---- S04 "embernya" (15.74-19.60): CU ember di tangan Ucup, Bu Wati melambai ke ember; lalu Satria menatap datar
function act04(t) { skyOn(0); extras(t, { focus: LW(-8, 0, -4), wave: 1 }); EMBU.visible = true;
  st('sat', LW(-6.5, 0, -5.4), Math.PI - 0.15, t, { expr: 'bored' }); st('ucup', LW(-8.0, 0, -5.2), Math.PI + 0.35, t, { expr: 'senang' }); holdBucket(ucup, t, { sway: 0.3 });
  st('wati', W1.counter, 0.1, t, { expr: 'happy' }); play(wati, 'wave_goodbye_02', (t - 15.0) * 1.2 % 3, { weight: 0.9 }); upright(wati); face(wati, t, { expr: 'happy', mouth: 'cheeky', brows: 'up' });
  st('adit', LW(-10.4, 0, -4.0), 0.6, t, { expr: 'senang' }); play(adit, 'wave_goodbye_01', (t - 15.5) * 1.1 % 3, { weight: 0.9 }); upright(adit); }
scn({ id: 'tk2_s04', t0: 15.74, t1: 19.60, indoor: false, light: LIGHT_DAY,
  segs: [ { kind: 'ins', t0: 15.74, t1: 17.1, dof: 0.003, maxblur: 0.009, keys: () => { POSEAT(16.4); const b = EMBU.position.clone().add(V3(0, 0.25, 0)); return [K(15.74, b.clone().add(V3(-0.9, 0.05, -1.5)), b, 34, 'flow'), K(17.1, b.clone().add(V3(-0.6, 0.1, -1.1)), b, 34, 'flow')]; } },
    CU(sat, 17.1, 19.6, { hf: 0.8, hf1: 0.68, fov: 30, ang: -0.35, push: true, dof: 0.0035, tm: 18.3 }) ],
  perform(t) { act04(t); } });
