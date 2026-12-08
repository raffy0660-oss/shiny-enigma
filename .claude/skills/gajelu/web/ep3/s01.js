
// ================= SCENE 01 - TERAS RUMAH KUNING SATRIA (0.00 - 14.10): shot 2 panggil, shot 3 rebutan kopi (narasi), shot 4 ajakan bakso =================
// Satria duduk di dingklik di teras rumah kuningnya (menghadap Gang Mawar, -z). Meja kecil + kopi di sebelah kirinya, kursi merah kosong (tempat Adit biasa santai).
// Adit lewat di jalan, dipanggil, masuk lewat gerbang, menghampiri. Kopi disodorkan lalu ditarik. Lalu ajakan bakso + bubble mangkuk, Adit duduk di kursi merah.
const wy = (x, y, z) => YARD.group.localToWorld(V3(x, y, z));
const TABLE = wy(0.1, 0, 0.3), CHAIR = wy(0.8, 0, 0.05), SATP = STOOL.position.clone();
const S1 = { satSeat: V3(SATP.x, PORCH_Y + 0.3, SATP.z), chairSeat: V3(CHAIR.x, PORCH_Y + 0.5, CHAIR.z), aditSpot: V3(-6.15, 0, -15.0),
  road: [V3(-1.8, 0, -16.75), V3(-4.6, 0, -16.75)], toGate: [V3(-4.6, 0, -16.75), V3(-7.8, 0, -16.45), V3(-7.84, 0, -15.0), V3(-6.15, 0, -15.0)] };
function aditAt(t) {
  const satH = V3(SATP.x, PORCH_Y + 1.15, SATP.z);
  if (t < 1.6) { walkTo(adit, S1.road[0], S1.road[1], -1.0, 1.6, t, { rate: 1.2 }); if (t > 0.5) lookAtPoint(adit, satH, 0.5 * ss(0.5, 1.1, t)); }
  else if (t < 2.5) { idle(adit, S1.road[1], lerpYaw(Math.PI / 2, yawFrom(S1.road[1], SATP), ss(1.6, 2.0, t)), t); lookAtPoint(adit, satH, 0.8); }
  else if (t < 4.7) { pathWalk(adit, S1.toGate, 2.5, 4.7, t, { yaw1: yawFrom(S1.aditSpot, SATP) }); lookAtPoint(adit, satH, 0.5); }
  else if (t < 12.9) idle(adit, S1.aditSpot, yawFrom(S1.aditSpot, SATP), t);
  else { const k = ss(13.0, 13.7, t); const w = ss(12.9, 13.5, t), P = w < 0.5 ? S1.aditSpot.clone().lerp(V3(CHAIR.x - 0.2, 0, -14.95), w * 2) : V3(CHAIR.x - 0.2, 0, -14.95).lerp(V3(CHAIR.x, 0, CHAIR.z + 0.05), (w - 0.5) * 2); if (k < 0.15) idle(adit, P, lerpYaw(yawFrom(S1.aditSpot, SATP), Math.PI, ss(12.9, 13.5, t)), t); else sitOn(adit, S1.chairSeat, Math.PI, t, { k }); }
  // shot 3: eager reach for the offered cup (anticipation, overshoot), hand left hanging, then hands on hips
  if (t > 5.3 && t < 7.4) { const ant = pulse(5.3, 5.62, t), reach = ss(5.55, 5.95, t) * (1 - ss(6.9, 7.35, t)); const tgt = cupWorld().add(V3(0, 0.02, 0));
    const rest = at(adit, 'R_Upperarm', 0.15, -0.08, -0.45); armPalm(adit, 'R_', rest.lerp(tgt, reach).add(V3(0, 0.04 * ant, 0)), 0.2, -0.5, -0.3); leanSpine(adit, basis(adit).f, 0.12 * reach); }
  if (t > 7.3 && t < 9.2) { const k = ss(7.3, 7.7, t) * (1 - ss(8.9, 9.2, t)); if (k > 0.01) handsOnHips(adit); }
  const confused = ss(6.3, 6.6, t) * (1 - ss(8.6, 9.0, t));
  if (confused > 0.01) tiltHead(adit, 0.14 * confused, 0.05 * confused, 0);
  face(adit, t, { mouth: confused > 0.5 ? 'flat' : 'smile', brows: confused > 0.5 ? 'sad' : undefined, look: confused > 0.5 ? [-0.3, 0.1] : [0, 0] });
  if (t > 12.85 && t < 13.9) tiltHead(adit, 0, 0.12 * Math.sin((t - 12.85) * 9) * pulse(12.85, 13.9, t), 0);   // little nod "ya udah, ayo"
}
function satriaAt(t) {
  sitOn(sat, S1.satSeat, Math.PI, t, { k: 1 });
  const aH = headOf(adit);
  // calling Adit: right hand waves "sini" (0.2-1.5)
  if (t < 1.6) { const w = pulse(0.2, 1.5, t); if (w > 0.01) armPalm(sat, 'R_', at(sat, 'R_Upperarm', 0.32, -0.12, 0.08 + 0.05 * Math.sin(t * 11)), 0.3, -0.4, 0.2); lookAtPoint(sat, aH, 0.8); }
  else if (t < 3.6) lookAtPoint(sat, aH, 0.6);
  // shot 3: pick up the cup (L hand, table on his left), offer it, snatch it back, sip
  if (t >= 3.6 && t < 9.0) { const pick = ss(4.0, 4.4, t), offer = ss(4.7, 5.25, t), back = ss(6.02, 6.22, t), sip = ss(7.0, 7.4, t) * (1 - ss(8.3, 8.7, t));
    const rest = cupWorld(), lap = at(sat, 'Hip', 0.28, 0.14, 0.22), toAdit = at(sat, 'L_Upperarm', 0.2, -0.38, 0.0), mouth = at(sat, 'Head', 0.12, 0.03, -0.06);
    let p = rest.clone(); if (pick > 0) p = rest.clone().lerp(lap, pick); if (offer > 0 && back < 1) p = p.lerp(toAdit, offer * (1 - back)); if (back > 0) p = p.lerp(lap, back); if (sip > 0) p = p.lerp(mouth, sip);
    if (pick > 0.02) { armPalm(sat, 'L_', p, 0.2, 0.5, -0.3); holdCup(p); }
    lookAtPoint(sat, offer > 0.3 && back < 0.5 ? aH : t > 6.4 && t < 7.0 ? aH : cupWorld(), 0.5); }
  if (t >= 9.0) { YARD.cup.position.copy(PS.cup0); const g = pulse(11.25, 12.7, t); lookAtPoint(sat, aH, 0.75);
    if (g > 0.01) { const out = sat.root.position.clone().add(V3(-0.5, 1.15, -0.9)); armPalm(sat, 'R_', at(sat, 'R_Upperarm', 0.2, -0.1, -0.35).lerp(out, g), 0.3, -0.6, 0.1); }
    else armPalm(sat, 'R_', at(sat, 'R_Upperarm', 0.32, -0.1, -0.2), 0.3, -0.4, 0); }
  face(sat, t, { mouth: 'smile', brows: t > 9 ? 'up' : undefined });
}
scn({ id: 's01', t0: 0, t1: 14.1, indoor: false,
  segs: [
    { t0: 0, t1: 1.55, keys: [K(0, sp(-7.2, 1.75, -19.4), sp(-5.6, 0.95, -14.4), 43), K(0.95, sp(-6.8, 1.55, -18.4), sp(-5.5, 1.0, -14.5), 38), K(1.55, sp(-6.5, 1.45, -18.0), sp(-5.3, 1.05, -14.5), 34)] },
    { t0: 1.55, t1: 3.1, keys: [K(1.55, sp(-6.9, 1.5, -14.0), sp(-4.6, 1.4, -16.75), 38), K(3.1, sp(-6.9, 1.48, -14.0), sp(-4.7, 1.4, -16.6), 34)] },
    { t0: 3.1, t1: 4.65, keys: [K(3.1, sp(-6.7, 1.55, -18.2), sp(-5.2, 0.95, -14.3), 38), K(4.65, sp(-6.5, 1.45, -17.4), sp(-5.25, 0.95, -14.3), 34)] },
    { t0: 4.65, t1: 5.95, keys: [K(4.65, sp(-3.4, 1.2, -15.6), sp(-6.0, 0.95, -14.5), 36), K(5.95, sp(-3.5, 1.15, -15.4), sp(-6.1, 1.0, -14.6), 32)] },
    { t0: 5.95, t1: 6.65, keys: [K(5.95, sp(-3.5, 1.15, -15.4), sp(-6.1, 1.0, -14.6), 32), K(6.25, sp(-4.2, 1.2, -15.8), sp(-5.8, 0.95, -14.5), 30, 'inout'), K(6.65, sp(-4.3, 1.2, -15.8), sp(-5.8, 0.95, -14.5), 30)], shake: (t) => 0.004 * pulse(6.0, 6.3, t) },
    { t0: 6.65, t1: 8.05, keys: () => { satriaAt(7.2); aditAt(7.2); const a = headOf(adit), s = headOf(sat); return [K(6.65, a.clone().add(V3(1.9, 0.12, -1.5)), a.clone().add(V3(0, -0.02, 0)), 30), K(8.05, a.clone().add(V3(1.6, 0.1, -1.3)), a.clone().add(V3(0, -0.02, 0)), 27)]; } },
    { t0: 8.05, t1: 9.0, keys: [K(8.05, sp(-3.3, 1.35, -17.0), sp(-5.9, 0.95, -14.4), 38), K(9.0, sp(-3.4, 1.3, -17.0), sp(-5.9, 1.0, -14.4), 37)] },
    { t0: 9.0, t1: 10.55, keys: () => { satriaAt(10); aditAt(10); const a = headOf(adit), s = headOf(sat); return [K(9.0, s.clone().add(V3(-1.6, 0.1, -2.0)), s.clone().add(V3(0, -0.03, 0)), 34), K(10.55, s.clone().add(V3(-1.3, 0.08, -1.7)), s.clone().add(V3(0, -0.03, 0)), 31)]; } },
    { t0: 10.55, t1: 12.85, keys: () => { satriaAt(11.5); const s = headOf(sat); return [K(10.55, V3(s.x + 1.2, s.y + 0.35, s.z - 2.7), V3(s.x, s.y + 0.15, s.z), 36), K(12.85, V3(s.x + 1.4, s.y + 0.3, s.z - 3.0), V3(s.x - 0.1, s.y + 0.1, s.z + 0.1), 38)]; } },
    { t0: 12.85, t1: 14.1, keys: () => { satriaAt(13.3); aditAt(13.3); const a = headOf(adit), s = headOf(sat); return [K(12.85, a.clone().add(V3(1.9, 0.15, -1.9)), a.clone().add(V3(-0.1, -0.1, 0)), 36), K(14.1, a.clone().add(V3(1.6, 0.1, -1.7)), a.clone().add(V3(-0.2, -0.15, 0)), 34)]; } },
  ],
  perform(t) {
    const g = HERO.satria; if (g) g.setGate(ss(2.0, 2.7, t));
    aditAt(t); satriaAt(t);
    // thought bubble with the bowl: pops in on "ngebakso" (10.62), held while he invites
    const bk = t > 10.5 && t < 12.85 ? Math.max(0, outBack(10.55, 10.9, t)) * (1 - ss(12.6, 12.85, t)) : 0;
    if (bk > 0.01) overlay(() => { const [hx, hy] = toScreen(headOf(sat).add(V3(0, 0.35, 0))); const r = W * 0.2 * bk * (1 + 0.04 * Math.sin(t * 3));
      bubbleView(() => { cam.position.set(-299.15, 1.45, 0.95); cam.lookAt(-300, 0.92, 0); cam.fov = 30; cam.updateProjectionMatrix(); }, Math.min(W * 0.75, Math.max(W * 0.25, hx + W * 0.18)), Math.max(r + H * 0.06, hy - r * 1.2), r, { tail: [hx, hy] }); });
  } });
