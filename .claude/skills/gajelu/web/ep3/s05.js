
// ================= SCENE 05 - RUMAH PAK AMBA, LUAR (67.30 - 87.86): shot 14 tiba, shot 15 tanya Pak Wowo, shot 16 Reyhan, shot 17 masuk =================
// Rumah Pak Amba (denah #15) menghadap Gang Melati. Cahaya makin dingin dan redup. Kerumunan = siluet hitam tanpa wajah. Pak Wowo di tepi kerumunan.
const AG = AMBA.house.gate, AD = AMBA.house.door;
const gateW = () => AMBA.group.localToWorld(V3(AG.x, 0, AG.z)), doorW = () => AMBA.group.localToWorld(V3(AD.x, 0, AD.z));
const S5 = { stop: { sat: V3(14.55, 0, 9.55), adit: V3(15.45, 0, 9.35), rey: V3(13.7, 0, 9.2), budi: V3(14.9, 0, 8.6) }, wowo: V3(14.95, 0, 10.55) };
function yardCrowd(t) { crowd(t, true); }
function friends(t) {
  const arr = (C, from, via, to, who, yawEnd) => { const pts = [from, via, to]; const L1 = from.distanceTo(via), L2 = via.distanceTo(to), tot = L1 + L2, lin = cl((t - 67.4) / 3.3), s = (lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7) * tot;
    const P = s < L1 ? from.clone().lerp(via, s / L1) : via.clone().lerp(to, (s - L1) / L2), dir = s < L1 ? via.clone().sub(from) : to.clone().sub(via), moving = t > 67.4 && t < 70.7; const yaw = lerpYaw(Math.atan2(dir.x, dir.z), yawEnd, ss(70.1, 70.9, t));
    place(C, P, yaw); if (moving) play(C, 'walk', (t - 67.4) * 1.05 + 0.3 + who); else play(C, 'standing_relax', t * 0.8 + who * 1.3); return P; };
  const S = S5.stop, Y = 0.0;
  if (t < 82.4) { arr(sat, V3(11.6, 0, 5.4), V3(14.0, 0, 6.3), S.sat, 0, Y); arr(adit, V3(10.3, 0, 5.6), V3(15.0, 0, 6.2), S.adit, 1, Y); arr(rey, V3(9.8, 0, 5.1), V3(13.4, 0, 6.6), S.rey, 2, Y); arr(budi, V3(10.8, 0, 5.8), V3(14.6, 0, 6.6), S.budi, 3, Y); }
  else {                                          // 82.4+: Adit leads them to the porch, through the gate, to the door (86.2-87.86)
    const g = gateW(), d = doorW(), path = (a, off) => [a, V3(g.x + off, 0, g.z - 1.2), V3(g.x + off * 0.5, 0, g.z + 0.6), V3(d.x + off, 0, d.z - 0.45)];
    const go = (C, a, who, off, t0) => { const pts = path(a, off), L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const dd = pts[i].distanceTo(pts[i - 1]); L.push(dd); tot += dd; }
      const lin = cl((t - t0) / (87.7 - t0)), u = (lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7) * tot; let s = u, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
      const P = pts[i].clone().lerp(pts[i + 1], Math.min(1, s / L[i])), dir = pts[i + 1].clone().sub(pts[i]); place(C, P, Math.atan2(dir.x, dir.z)); C.root.position.y = gYs(P.x, P.z); C.root.updateMatrixWorld(true);
      if (t > t0 && t < 87.7) play(C, 'walk', (t - t0) * 0.95 + 0.3 + who); else play(C, 'standing_relax', t * 0.8 + who); };
    go(adit, S.adit, 1, 0.05, 82.9); go(sat, S.sat, 0, -0.3, 83.2); go(rey, S.rey, 2, -0.5, 83.5); go(budi, S.budi, 3, 0.4, 83.4);
  }
  // cautious posture: shoulders slightly in, looking around at the crowd (77.6-82.4)
  if (t > 77.6) for (const [C, sd] of [[sat, 0], [adit, 1.7], [rey, 3.1], [budi, 4.4]]) { const k = ss(77.6, 78.6, t); lookAtPoint(C, headOf(C).clone().add(V3(Math.sin(t * 0.9 + sd) * 2.2, -0.15, 2.0)), 0.55 * k); }
  face(sat, t, { mouth: 'flat', brows: t > 71 ? 'sad' : undefined, look: [0.2, 0] }); face(adit, t, { mouth: t > 82 ? 'smile' : 'flat', brows: undefined }); face(rey, t, { mouth: t > 74.9 ? 'shout' : 'flat' }); face(budi, t, { mouth: 'flat' });
}
function wowoAt(t) {
  place(wowo, S5.wowo, Math.PI); play(wowo, 'standing_relax', t * 0.7 + 3); lookAtPoint(wowo, headOf(t < 73 ? sat : t < 77 ? rey : sat), 0.6);
  armsCrossed(wowo); face(wowo, t, { mouth: 'flat', happyEyes: false }); if (t > 73.3 && t < 74.7) tiltHead(wowo, 0.06, 0.04 * Math.sin((t - 73.3) * 6), 0);
}
function reyAct(t) { const k = pulse(74.9, 77.3, t); if (k > 0.01) { tiltHead(rey, -0.1 * k, 0.1 * k, 0); const pt = headOf(rey).clone().add(V3(0.2, -0.45, 0.5)); armPalm(rey, 'L_', pt, 0.2, 0.5, 0.3); armPalm(rey, 'R_', pt.clone().add(V3(-0.5, 0, 0)), 0.2, -0.5, 0.3); } }
scn({ id: 's05', t0: 67.3, t1: 87.86, indoor: false,
  segs: [
    { t0: 67.3, t1: 71.12, keys: [K(67.3, V3(8.5, 4.4, -0.6), V3(16.0, 1.3, 11.0), 48), K(69.2, V3(11.0, 3.6, 2.6), V3(15.9, 1.2, 11.0), 44), K(71.12, V3(12.2, 3.2, 3.8), V3(15.4, 1.1, 10.6), 42)] },
    { t0: 71.12, t1: 73.31, keys: () => { friends(72); wowoAt(72); return [K(71.12, headOf(sat).clone().add(V3(-2.5, 0.14, -0.2)), headOf(sat).clone().add(V3(0, -0.03, 0.3)), 31), K(73.31, headOf(sat).clone().add(V3(-2.1, 0.12, -0.1)), headOf(sat).clone().add(V3(0, -0.03, 0.3)), 28)]; } },
    { t0: 73.31, t1: 74.9, keys: () => { friends(74); wowoAt(74); return [K(73.31, headOf(wowo).clone().add(V3(-2.5, 0.1, -0.9)), headOf(wowo).clone().add(V3(0, -0.05, 0)), 32), K(74.9, headOf(wowo).clone().add(V3(-2.1, 0.08, -0.8)), headOf(wowo).clone().add(V3(0, -0.05, 0)), 29)]; } },
    { t0: 74.9, t1: 77.5, keys: () => { friends(76); wowoAt(76); return [K(74.9, headOf(rey).clone().add(V3(-2.5, 0.12, -0.2)), headOf(rey).clone(), 31), K(77.5, headOf(rey).clone().add(V3(-1.9, 0.1, -0.1)), headOf(rey).clone(), 26)]; } },
    { t0: 77.5, t1: 82.4, keys: [K(77.5, V3(11.5, 3.0, 4.6), V3(14.8, 1.1, 10.0), 42), K(80.0, V3(12.4, 3.0, 5.0), V3(14.8, 1.1, 10.0), 40), K(82.4, V3(12.8, 2.9, 5.4), V3(14.9, 1.15, 9.6), 40)] },
    { t0: 82.4, t1: 87.86, keys: () => { const g = gateW(), d = doorW(); return [K(82.4, V3(g.x - 0.9, 3.0, g.z - 4.8), V3(g.x, 1.1, g.z + 0.5), 42), K(85.0, V3(g.x - 0.8, 2.8, g.z - 3.4), V3(d.x, 1.2, d.z), 40), K(87.86, V3(g.x - 0.6, 2.6, g.z - 1.8), V3(d.x, 1.3, d.z + 0.3), 38)]; } },
  ],
  perform(t) {
    friends(t); wowoAt(t); reyAct(t); yardCrowd(t);
    // the whole exterior sequence: Gate opens as they pass; porch door open (dark inside)
    AMBA.setGate(ss(83.0, 84.0, t)); AMBA.setDoor(ss(82.0, 83.0, t));
  } });
