
// ================= SCENE 02 - GRUP WHATSAPP (14.10 - 30.55): shot 5 buka WA di teras, shot 6 chat full-screen =================
// Narasi 14.32-17.86: Satria (di dingklik, teras rumah kuning) mengeluarkan HP, membuka WhatsApp, kamera POV mendekat ke layar, lalu transisi ke WhatsApp full-screen.
// Chat full-screen 17.9-30.55: pesan muncul satu-satu sesuai suara, typing indicator, sentuhan layar, notifikasi.
const WA_TAPS = [{ t: 17.95, x: 540, y: 1700 }, { t: 18.15, x: 940, y: 1700 }, { t: 22.0, x: 940, y: 1700 }, { t: 28.3, x: 940, y: 1700 }];
const WA_NOTIF = { t: 20.38, title: 'Reyhan WhatsApp', text: 'Gas!' };
function peopleAt(t) {
  sitOn(sat, PS.satSeat, Math.PI, t, { k: 1 });
  sitOn(adit, PS.chairSeat, Math.PI, t + 3, { k: 1 });
  // Adit relaxes in the red chair, now and then a sip of coffee
  const sip = pulse(15.3, 16.6, t) + pulse(24.2, 25.4, t); if (sip > 0.01) { const mouth = at(adit, 'Head', 0.12, -0.03, -0.06), rest = at(adit, 'Hip', 0.3, 0.18, 0.22); const p = rest.lerp(mouth, Math.min(1, sip)); armPalm(adit, 'L_', p, 0.2, 0.5, -0.3); holdCup(p); }
  else { const idle = at(adit, 'Hip', 0.3, 0.18, 0.22); armPalm(adit, 'L_', idle, 0.2, 0.5, -0.3); }
  face(adit, t, { mouth: 'smile' });
  // Satria: pulls the phone out of the pocket (14.5), holds it in front of the chest, thumb taps
  const out = ss(14.45, 15.2, t), pos = at(sat, 'Head', 0.42, -0.14, -0.3), pocket = at(sat, 'Hip', 0.1, -0.25, 0.02);
  const p = pocket.clone().lerp(pos, out); armPalm(sat, 'R_', p, 0.2, -0.4, 0.5); PHONE.visible = out > 0.02;
  PHONE.position.copy(wpos(sat, 'R_Palm')).add(V3(0, 0.05, 0)); PHONE.lookAt(wpos(sat, 'Head')); PHONE.scale.setScalar(1.9);
  const tapK = 0.5 + 0.5 * Math.sin(t * 9); armPalm(sat, 'L_', at(sat, 'R_Palm', 0.08, 0.02, 0.0 + 0.02 * tapK).add(V3(0, 0.0, 0)), 0.2, 0.4, -0.2);
  phoneScreen(t, t < 16.2 ? 'home' : 'wa');
  lookAtPoint(sat, PHONE.position, 0.7);
  face(sat, t, { mouth: 'smile', look: [0, -0.4] });
}
scn({ id: 's02', t0: 14.1, t1: 30.55, indoor: false,
  segs: [
    { t0: 14.1, t1: 15.7, keys: [K(14.1, sp(-3.4, 1.3, -16.4), sp(-5.5, 0.95, -14.4), 40), K(15.7, sp(-3.6, 1.25, -15.9), sp(-5.35, 1.05, -14.35), 33)] },
    { t0: 15.7, t1: 17.9, keys: () => { peopleAt(16.5); const h = headOf(sat), f = basis(sat).f; const eye = h.clone().addScaledVector(f, 0.22).add(V3(0, 0.03, 0)), ph = PHONE.position.clone();
      return [K(15.7, h.clone().add(V3(-0.9, 0.3, -1.1)), ph, 36), K(16.9, h.clone().add(V3(-0.6, 0.25, -0.95)), ph, 30), K(17.9, h.clone().add(V3(-0.5, 0.2, -0.8)), ph, 24)]; } },
    { t0: 17.9, t1: 30.55, keys: [K(17.9, [0, 1.5, 3], [0, 1.5, 0], 30), K(30.55, [0, 1.5, 3], [0, 1.5, 0], 30)] },
  ],
  perform(t) {
    HERO.satria && HERO.satria.setGate(1);
    peopleAt(t);
    if (t >= 17.55) STATE.full = (g, tt) => { const a = Math.min(1, (tt - 17.55) / 0.35); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = a; drawWhatsApp(g, W, H, tt, { taps: WA_TAPS, notif: WA_NOTIF }); g.globalAlpha = 1; };
    if (t >= 17.55 && t < 17.9) { /* 3D underneath cross-fades out: draw it under the WA layer */ STATE.full = null; overlay(() => { const a = Math.min(1, (t - 17.55) / 0.35); og.save(); og.globalAlpha = a; drawWhatsApp(og, W, H, t, { taps: WA_TAPS, notif: WA_NOTIF }); og.restore(); }); }
  } });
