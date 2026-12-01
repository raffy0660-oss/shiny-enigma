
// ================= SCENE 04 - GEROBAK BAKSO (52.50 - 67.30): shot 10 lihat gerobak, shot 11-12 tanya mas penjaga, shot 13 alamat =================
// Gerobak di pinggir Jl. Jagang Raya (3.7, 12.4), sisi pembeli menghadap -x. Mas penjaga (voxel boy) berdiri di belakang meja, senyum lebar, jawaban datar "Tergantung orangnya".
const GP = GRB.group.position;
const S4 = { mas: V3(2.7, 0, 13.85), spot: { sat: V3(2.7, 0, 12.15), adit: V3(1.5, 0, 12.95), budi: V3(1.8, 0, 11.3), rey: V3(0.95, 0, 12.25) }, counter: 1.06 };
const YAW4 = { sat: 0, adit: Math.PI * 0.35, budi: Math.PI * 0.1, rey: Math.PI * 0.3 };
const walkIn = (C, to, yawEnd, who) => { const from = V3(0.5 + (who === 3 ? -0.5 : who === 2 ? 0.7 : 0.0), 0, 6.6 + who * 0.15), lin = cl((t4 - 52.5) / 1.95), uu = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7;
  const P = from.clone().lerp(to, uu), moving = t4 > 52.5 && t4 < 54.45; place(C, P, lerpYaw(yawFrom(from, to), yawEnd, ss(53.9, 54.6, t4))); if (moving) play(C, 'walk', (t4 - 52.5) * 1.7 + 0.3 + who); else play(C, 'standing_relax', t4 * 0.8 + who * 1.3); };
let t4 = 0;
function crew(t) {
  t4 = t; const S = S4.spot;
  walkIn(sat, S.sat, YAW4.sat, 0); walkIn(adit, S.adit, YAW4.adit, 1); walkIn(rey, S.rey, YAW4.rey, 2); walkIn(budi, S.budi, YAW4.budi, 3);
  const cart = V3(GP.x, 1.5, GP.z);
  // Satria points at the cart (52.8-54.3), friends turn and hurry
  const pk = pulse(52.8, 54.3, t); if (pk > 0.01 && t < 54.5) { const sh = wpos(sat, 'R_Upperarm'); armPalm(sat, 'R_', sh.clone().add(cart.clone().sub(sh).setLength(sat.armL * 0.95)).lerp(at(sat, 'Hip', 0.2, -0.2, 0), 1 - pk), 0, -0.4, 0.3); lookAtPoint(sat, cart, 0.7); }
  if (t > 52.5 && t < 53.6) for (const C of [adit, rey, budi]) lookAtPoint(C, cart, 0.5 * pulse(52.7, 53.5, t));
  // mas penjaga behind the counter, working: stirs the pot, wipes the counter; gives the paper at 62.1
  place(mas, S4.mas, Math.PI); play(mas, 'standing_relax', t * 0.8 + 5); lookAtPoint(mas, headOf(t > 60.4 && t < 61.9 ? adit : t > 57.8 && t < 60.5 ? budi : sat), 0.7);
  const give = ss(62.0, 62.9, t) * (1 - ss(63.9, 64.4, t)), rest = at(mas, 'Hip', 0.28, -0.22, 0.12), noteOut = V3(2.7, 1.0, 12.95);
  if (t < 62.0) armPalm(mas, 'L_', V3(3.15, S4.counter + 0.02, 13.35 + Math.sin(t * 5) * 0.08), 0.1, 0.4, 0.2);
  armPalm(mas, 'R_', rest.clone().lerp(noteOut, give), 0.2, -0.4, 0.4);
  const rd = ss(64.4, 65.0, t);
  if (t >= 62.0) { NOTE.group.visible = true; const inSat = at(sat, 'Head', 0.36, 0.0, -0.22), pos = t < 64.4 ? rest.clone().lerp(noteOut, give) : noteOut.clone().lerp(inSat, rd);
    NOTE.group.position.copy(pos); NOTE.group.scale.setScalar(2.0); NOTE.group.lookAt(t < 64.4 ? pos.clone().add(V3(0, 0.3, 1)) : headOf(sat));
    if (rd > 0.02) armPalm(sat, 'R_', NOTE.group.position.clone().add(V3(0, -0.03, 0)), 0.2, -0.4, 0.4);
    if (t > 61.9 && t < 64.5) { const rc = ss(62.5, 63.2, t); armPalm(sat, 'R_', at(sat, 'Hip', 0.35, -0.1, 0.12).lerp(noteOut.clone().add(V3(0, 0, -0.15)), rc), 0.2, -0.4, 0.4); } }
  if (t >= 64.4) lookAtPoint(sat, NOTE.group.position, 0.8); else if (t > 54.5) lookAtPoint(sat, t > 56.5 && t < 62 ? headOf(mas) : headOf(mas), 0.7);
  // reactions: Budi leans in (57.9), Adit curious (60.5)
  if (t > 57.5 && t < 61) { leanSpine(budi, basis(budi).f, 0.18 * pulse(57.7, 60.4, t)); tiltHead(budi, 0.12 * pulse(57.9, 60.4, t), 0, 0); }
  if (t > 60.3 && t < 62.2) tiltHead(adit, -0.12 * pulse(60.4, 62, t), 0.05, 0);
  if (t > 54.6 && t < 62) for (const C of [adit, rey, budi]) lookAtPoint(C, headOf(mas), 0.5);
  face(sat, t, { mouth: 'smile', brows: t > 56.5 && t < 62 ? 'up' : undefined }); face(adit, t, { mouth: t > 56.5 ? 'flat' : 'smile', brows: t > 57 ? 'up' : undefined });
  face(rey, t, { mouth: 'flat' }); face(budi, t, { mouth: 'flat', brows: t > 57.5 && t < 60.5 ? 'angry' : undefined });
  const fl = t > 56.5 && t < 62 && talking(t, 'PENJAGA GEROBAK') ? 'flat' : 'grin'; face(mas, t, { expr: t > 56.54 && t < 57.9 ? 'neutral' : 'happy', mouth: fl === 'flat' ? 'flat' : undefined });
}
const N = (h, dx, dy, dz) => h.clone().add(V3(dx, dy, dz));
scn({ id: 's04', t0: 52.5, t1: 67.3, indoor: false,
  segs: [
    { t0: 52.5, t1: 54.6, keys: [K(52.5, V3(0.9, 2.3, 2.4), V3(1.2, 0.95, 9.0), 48), K(54.6, V3(-1.6, 2.0, 7.4), V3(2.4, 1.0, 12.4), 44)] },
    { t0: 54.6, t1: 56.54, keys: () => { crew(55.5); return [camOTS(54.6, headOf(sat), headOf(mas), { back: 2.0, side: 0.7, dy: 0.3, fov: 32 }), camOTS(56.54, headOf(sat), headOf(mas), { back: 1.7, side: 0.65, dy: 0.28, fov: 30 })]; } },
    { t0: 56.54, t1: 57.9, keys: () => { crew(57.0); return [camOTS(56.54, headOf(mas), headOf(sat), { back: 2.1, side: 0.7, dy: 0.3, fov: 32 }), camOTS(57.9, headOf(mas), headOf(sat), { back: 1.8, side: 0.65, dy: 0.28, fov: 30 })]; } },
    { t0: 57.9, t1: 60.52, keys: () => { crew(59); const b = headOf(budi); return [K(57.9, b.clone().add(V3(-2.7, 0.15, -0.4)), b.clone().add(V3(0, -0.03, 0)), 31), K(60.52, b.clone().add(V3(-2.3, 0.12, -0.3)), b.clone().add(V3(0, -0.03, 0)), 28)]; } },
    { t0: 60.52, t1: 61.94, keys: () => { crew(61); const a = headOf(adit); return [K(60.52, a.clone().add(V3(-2.6, 0.15, 0.3)), a.clone().add(V3(0, -0.03, 0)), 31), K(61.94, a.clone().add(V3(-2.2, 0.12, 0.3)), a.clone().add(V3(0, -0.03, 0)), 28)]; } },
    { t0: 61.94, t1: 64.3, keys: [K(61.94, V3(1.1, 1.5, 15.3), V3(2.7, 1.15, 13.0), 36), K(64.3, V3(1.4, 1.45, 15.0), V3(2.7, 1.2, 12.9), 32)] },
    { t0: 64.3, t1: 67.3, keys: () => { crew(65.5); const n = NOTE.group.position.clone(), s = headOf(sat); return [K(64.3, s.clone().add(V3(1.0, 0.14, -1.7)), s.clone().add(V3(0, -0.08, 0)), 30), K(65.9, s.clone().add(V3(0.9, 0.1, -1.5)), n.clone(), 26), K(67.3, s.clone().add(V3(0.85, 0.1, -1.4)), n.clone(), 24)]; } },
  ],
  perform(t) {
    crew(t);
    // address insert, full screen (65.9-67.3), cross-fade in
    if (t >= 65.7) { const a = ss(65.7, 66.05, t); if (t < 66.05) overlay(() => { og.save(); og.globalAlpha = a; drawAddressCard(og, W, H, t - 65.7); og.restore(); }); else STATE.full = (g, tt) => drawAddressCard(g, W, H, tt - 65.7); }
  } });
