// ================= EP2 S07-S09 (26.70 - 34.80 s): baling-baling -> helikopter mendarat di lapangan -> turun Tuan Buas =================
const heliP = (t) => { const u = E3(26.7, 31.95, t), k = 1 - u; return V3(602 - 14 * k, 24 * Math.pow(k, 1.5), 22 + 78 * k); };
function actHeli(t) {
  skyOn(0); const p = heliP(t), k = 1 - E3(26.7, 31.95, t); extras(t, { focus: LW(2, 0, 22), look: heliP(t).add(V3(0, 1, 0)) });
  HELI.group.visible = true; HELI.group.position.copy(p); HELI.group.rotation.set(0.14 * Math.min(1, k * 3) * (1 - ss(30.5, 31.9, t) * 0.0), Math.PI + 0.12 * Math.sin(t * 0.8) * Math.min(1, k), 0, 'YXZ'); HELI.setRotor(t < 34.0 ? 7.5 : 7.5 - 4.5 * ss(34.0, 36.5, t)); HELI.setLights(false); HELI.setGrounded(p.y < 0.25); HELI.setDoor(E3(32.45, 33.0, t)); HELI.update(t);
  heliDust(t, LW(2, 0, 22), ss(29.6, 31.3, t) * (1 - ss(33.2, 36.0, t)) * (p.y < 9 ? 1 : 0.4));
  // penonton berdiri membelakangi kamera, menengadah ke helikopter
  const hp = p.clone().add(V3(0, 1, 0)); const yawUp = 0.0; const look = (C) => lookAtPoint(C, hp, 0.9);
  st('sat', LW(-4.6, 0, 3.6), yawUp, t, { expr: t < 29.4 ? 'surprised' : 'shocked' }); look(sat); st('ucup', LW(-2.7, 0, 3.9), yawUp - 0.1, t, { expr: 'kaget' }); look(ucup); sunglassesOn(ucup, 1); st('adit', LW(-6.6, 0, 3.3), yawUp + 0.1, t, { expr: 'surprised' }); look(adit);
  // Tuan Buas turun
  if (t > 32.75) { const door = HELI.group.localToWorld(HELI.anchors.doorStep.clone()); const pts = [door.clone().add(V3(-0.3, 0, 0.0)), LW(0.9, 0, 19.7), LW(0.4, 0, 17.4)]; const sw = t > 32.95 ? pathWalk(tuan, pts, 32.95, 34.9, t, { yaw1: yawFrom(LW(0.4, 0, 17.4), LW(-1.6, 0, 10.6)) }) : null;
    if (!sw) { place(tuan, door.clone().add(V3(-0.3, 0, 0.0)), Math.PI - 0.5); tuan.root.position.y = 0.0; play(tuan, 'standing_relax', t); } upright(tuan); face(tuan, t, { expr: 'smug' }); holdKoper(tuan, t, { open: 0 }); }
}
scn({ id: 'tk2_s06', t0: 26.70, t1: 34.80, indoor: false, light: LIGHT_DAY,
  segs: [
    { kind: 'wide', t0: 26.70, t1: 28.30, dof: 0.002, maxblur: 0.006, keys: [K(26.7, LW(-4.2, 1.25, -0.9), LW(-2.0, 7.5, 40), 52, 'inout'), K(28.3, LW(-4.0, 1.25, -0.4), LW(-1.0, 6.5, 40), 50, 'inout')] },
    CU(sat, 28.30, 29.60, { hf: 0.74, hf1: 0.62, fov: 30, ang: 0.0, push: true, dy: -0.05, dof: 0.003, tm: 28.9 }),
    { kind: 'wide', t0: 29.60, t1: 32.05, dof: 0.002, maxblur: 0.006, keys: () => { const ks = []; for (let t = 29.6; t <= 32.05 + 1e-6; t += 0.4) ks.push(K(t, LW(-8.0, 1.6, 8.8), heliP(t).add(V3(0, 1.2, 0)), 46 - 4 * (t - 29.6) / 2.45, 'flow')); return ks; } },
    { kind: 'low', t0: 32.05, t1: 32.8, dof: 0.003, maxblur: 0.008, keys: [K(32.05, LW(-3.4, 0.45, 14.5), LW(2.0, 1.2, 22), 42, 'flow'), K(32.8, LW(-2.6, 0.45, 14.0), LW(1.2, 1.3, 22), 38, 'flow')] },
    { kind: 'low', t0: 32.8, t1: 34.8, dof: 0.0035, maxblur: 0.009, keys: [K(32.8, LW(-0.2, 0.7, 13.5), LW(0.6, 1.2, 22), 40, 'flow'), K(33.9, LW(-1.2, 0.6, 13.6), LW(0.7, 1.4, 18.6), 38, 'flow'), K(34.8, LW(-1.3, 0.55, 13.5), LW(0.4, 1.3, 17.4), 34, 'flow')] },
  ],
  perform(t) { actHeli(t); } });
