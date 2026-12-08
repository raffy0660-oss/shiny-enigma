// ================= EP2 S01-S02 (0 - 6.30 s): HOOK rebahan miring (seperti Ep1) -> masuk ke layar HP: video Ucup jatuh, penonton tembus 10.000.000 -> HP panas =================
// Waktu video = waktu VO. 0-1.8 "Video Ucup jatuh kemarin" (HP di dalam frame, kamera dolly terus) | 2.06 "sepuluh juta penonton" (POV layar, angka melewati 10.000.000) | 4.16-5.84 "HP gw sampai panas" (keluar POV, HP berkedut, uap).
await TKM.loadClip('ucup');
const HP_T0 = 1.5;                                            // klip 'ucup' mulai dari t = 0 video (ta = t)
const phoneCfg2 = { t0: HP_T0, openAt: -2, splashLen: 0.5, swipeLen: 0.5, clips: ['ucup'], swipes: [] };
globalThis.UCUP_VIEWS = (t) => ({ n: 10000000 + (t - 2.06) * 4300, k: Math.exp(-(((t - 2.06) / 0.55) ** 2)) });
const heat2 = (t) => E3(4.1, 4.9, t) * (1 - E3(5.9, 6.3, t));
const satExpr2 = (t) => (t < 1.9 ? 'bored' : t < 4.1 ? 'shocked' : t < 5.0 ? 'surprised' : 'annoyed');
globalThis.satHookFrame = (t) => {
  globalThis.PH_RES = (t > 2.2 && t < 4.3) ? 2 : 1;
  kamarLight({ phone: 1, k: 0.28 }); PH.setCfg(phoneCfg2);
  const hk = t < 2.6 ? 1 - E3(1.9, 2.6, t) : 0, h = heat2(t), shake = h * (0.012 * Math.sin(t * 30) + 0.008 * Math.sin(t * 41 + 1));      // <= 6.5 Hz alias-aman: 30/41 rad/s = 4.8/6.5 Hz
  const L = lieSide(sat, t, { knees: 0.3, phoneOff: LIE.phoneOff.clone().add(V3(0, 0, 0.18 * hk)).add(V3(shake, shake * 0.7, 0.02 * h)) });
  lieHold(sat, t, L);
  globalThis.PH_HEAT = h;
  if (t >= 2.9 && t < 4.05) { sat.root.visible = false; sat.blob.visible = false; PHS.visible = false; PHP.visible = false; KM.setPhoneLight(PH.group.position, 0.0); }      // POV mata: kamera = mata Satria
  { const wr = t < 1.5 ? 1 : 1 - E3(1.5, 2.6, t); if (wr > 0.001) hookTurn(sat, wr); }
  { let lk = [0, 0]; if (t < 2.6) { const ff = faceFrame(sat), d = wpos(sat, 'Head').add(V3(0, 0, -0.1)).add(L.phoneOff).sub(ff.c).normalize(), w = 1 - E3(1.9, 2.6, t); lk = [Math.max(-0.9, Math.min(0.9, d.dot(ff.r) * 1.4)) * w, Math.max(-0.9, Math.min(0.9, -d.dot(ff.u) * 1.4)) * w]; }
    sat.setFace({ expr: satExpr2(t), look: lk, blink: blinkAt(t, 0.3), brows: t > 4.1 ? 'up' : undefined }); }
  return L; };
scn({ id: 'tk2_s01', t0: 0, t1: 6.3, indoor: true, light: { inSun: 0.0, inHemi: 0.1, ex: 0.86, env: 0.12, bloom: 0.1, rim: 1.6 },
  segs: [
    { kind: 'mcu', t0: 0, t1: 6.3, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(0.8); const ff = faceFrame(sat), p0 = ff.c.clone().addScaledVector(HOOKD, 1.25).add(V3(0, 0.1, 0)), tg0 = ff.c.clone().add(V3(0.0, -0.05, 0.14));
      POSEAT(3.3); const phC = PH.group.getWorldPosition(V3()), q = PH.group.quaternion, nn = V3(0, 0, 1).applyQuaternion(q), pUp = V3(0, 1, 0).applyQuaternion(q), p1 = phC.clone().add(V3(-0.78, 1.0, 0.0));
      const eye = phC.clone().addScaledVector(nn, 0.30), f = phC.clone().sub(eye).normalize(), u0 = V3(0, 1, 0).sub(f.clone().multiplyScalar(f.y)).normalize(), phi = Math.atan2(f.dot(V3().crossVectors(u0, pUp)), u0.dot(pUp)), roll = -phi * 180 / Math.PI;
      const fovPOV = 2 * Math.atan(0.92 * 0.1307 * 2.2 / 2 / 0.30) * 180 / Math.PI, KE = (t, o = V3()) => ({ t, pos: eye.clone().add(o).toArray(), tgt: phC.clone().addScaledVector(o, 0.5).toArray(), fov: fovPOV, roll, ease: 'flow' });
      const pW = ff.c.clone().addScaledVector(HOOKD, 2.4).add(V3(0, 0.25, 0)), tgW = ff.c.clone().add(V3(0.0, -0.1, 0.25)), pM = ff.c.clone().addScaledVector(HOOKD, 1.7).add(V3(0, 0.15, 0)), tgM = ff.c.clone().add(V3(0.0, -0.07, 0.19));
      return [K(0, pW, tgW, 42, 'flow'), K(0.8, pM, tgM, 42, 'flow'), K(1.5, p0.clone().lerp(tg0, 0.03), tg0, 42, 'flow'), K(2.2, p1, phC, 30, 'flow'), { ...KE(2.9), ease: 'inout' },
        KE(3.3, V3(0.003 * Math.sin(3.3 * 1.9), 0.003, 0)), { ...KE(4.05), ease: 'inout' }, K(4.9, KW(0.8, 1.35, 0.7), KW(-1.3, 0.8, -1.0), 38, 'inout'), K(6.3, KW(0.55, 1.28, 0.55), KW(-1.3, 0.8, -1.0), 34, 'inout')]; } },
  ],
  perform(t, c) { satHookFrame(t); } });
// kilau panas di layar HP + uap (overlay 2D, fungsi t): tint oranye saat HP panas, uap lembut naik dari HP
overlayP((t) => { const h = heat2(t); if (h < 0.01 || t > 6.3) return; const p = toScreen(PH.group.getWorldPosition(V3())); og.save(); og.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const u = ((t * 0.55 + i * 0.2) % 1), x = p[0] + Math.sin(t * 2.2 + i * 2.1) * W * 0.04 * u, y = p[1] - u * H * 0.16, r = W * (0.03 + 0.05 * u), gr = og.createRadialGradient(x, y, 0, x, y, r); const a = 0.2 * h * Math.sin(Math.PI * u); gr.addColorStop(0, `rgba(255,215,190,${a})`); gr.addColorStop(1, 'rgba(255,200,170,0)'); og.fillStyle = gr; og.beginPath(); og.arc(x, y, r, 0, 7); og.fill(); }
  og.restore(); });
